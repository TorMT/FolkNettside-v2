# Future Gunnerus engineering demo

Gunnerus is planned as the final public example vessel for the Engineering landing/workspace once the v2 system is mature.

The sourced engineering baseline now lives in `data/engineering/gunnerus-sources.json`. Current principal dimensions follow NTNUs 2023 specification after the 2019 prolongation (Loa 36.25 m); older pre-prolongation 31.25 m data must not silently override the current vessel geometry.

## Goal

Use one sourced vessel model through the complete engineering workflow:

1. Model / assembly tree
2. Hydrostatics
3. Resistance
4. Propulsion
5. Future structure/FEM and CFD demonstrations where the source geometry is suitable

The example is especially useful because the vessel configuration can demonstrate multiple propulsion components, including two azimuth units and a tunnel thruster, rather than the current one-thruster fixture.

## Source requirements

The public demo must not claim to represent Gunnerus until the model and principal data are backed by documented sources.

The final model metadata should include at minimum:

- vessel name
- source URL/document/reference
- source organisation/author where applicable
- source revision/date
- geometry provenance
- unit system
- any transformations or simplifications performed
- which values are measured/sourced versus assumed
- licensing/permission information for geometry, imagery and data

## Analysis provenance

Results should distinguish:

- **Sourced vessel data**
- **Derived values calculated by v2**
- **Assumptions / simplified fixture values**

If a subsystem uses a simplified value for demonstration (for example thrust or propeller diameter), it must be labeled as an assumption rather than silently presented as Gunnerus data.

## Component model target

The semantic assembly should support at least:

```
Gunnerus
├ Hull
├ Azimuth PS
├ Azimuth SB
├ Tunnel Thruster
├ Superstructure
└ Other sourced components
```

Each propulsion component should retain a stable component ID and its own transform, axis and propulsion metadata.

Known sourced propulsion baseline:
- two 500 kW stern azimuth units;
- one 200 kW Brunvoll bow tunnel thruster;
- Kongsberg identifies Gunnerus as the first rim-drive azimuth installation in 2015;
- the 2025 NTNU service procurement identifies the two installed azimuth units as RDAZ1900.

Exact thruster positions/transforms, loading-condition CG and displacement remain intentionally unset until sourced geometry/drawings or measured data provide them. They must not be inferred from a sketch solely to make the demo run.

The existing generic `assembly-demo.3mf` remains the regression fixture until the sourced Gunnerus model is ready.


## Hull validation gate (before enabling hydro)

The pinned GLB is a **visualisation model**, not an approved hydrostatic input. Do not mark `part00` as hydro-enabled merely because it renders or a mesh library reports a nonzero volume.

A candidate hydro hull must pass **all** checks below, with evidence linked in the model's source/provenance metadata:

1. **Source and scope:** Record the hull geometry's original file, author/permission, source revision, vessel configuration (including the 2019 lengthening), and which appendages or deck structures have been intentionally excluded.
2. **Coordinates and units:** Confirm the import scale in metres, the mapping from source axes to engineering x/y/z axes, vertical datum/baseline, bow/stern direction, and sign convention for draft. Compare the geometric length, beam and depth against sourced principal dimensions; do not rescale silently to force a match.
3. **Surface isolation:** Extract only the *external underwater hull envelope*. Remove internal surfaces, duplicate/coincident faces, superstructure and decorative visual meshes. A combined hull-and-structure node such as `part00` is not by itself acceptable.
4. **Topology:** Verify a closed, orientable, two-manifold triangular boundary, with zero boundary edges, zero non-manifold edges, no self-intersections and no degenerate/zero-area triangles. Check consistently outward-facing normals and positive oriented enclosed volume.
5. **Hydro sanity:** At multiple declared drafts, verify finite positive immersed volume, physically sensible monotonic displacement, centroids within the hull bounds, positive waterplane area, and agreement of numerically integrated displacement with an independently checked reference or appropriately stated tolerance. Record the density used.
6. **Stability/loading:** For GM, GZ or equilibrium claims, use a separately sourced (or clearly labelled illustrative) loading condition with displacement, KG, LCG and TCG. Keep unsourced operational values unset rather than presenting fixture assumptions as actual Gunnerus data.
7. **Regression and review:** Add a small deterministic test case with geometry revision, transforms, expected hydro outputs, tolerance and failure cases. Obtain explicit review of the evidence before changing `analysisCapabilities.hydro.enabled`, `hydro.enabled` or any component-level `hydro` flag.

**Current decision (2026-12-27):** the display model is still not used for calculations. Hydro, structure, resistance and propulsion run on a separate closed hull built from the lines plan, `data/engineering/gunnerus-hull.glb`. The display model is shown around it (same coordinates) and is fetched after the hull.

### Validation record

| Field | Evidence / value |
|---|---|
| Hull source, revision, licence | `polarkonsult/Lines Plan Rev0.dxf` from shiplab/gunnerus, CC BY-NC 4.0. SHA-256 is stored in the GLB (`asset.extras`). |
| Built by | `python3 scripts/build_gunnerus_hull.py <clone of shiplab/gunnerus>` |
| 2019 configuration | The lines plan spans x = -1.0 to 35.29 m (LOA 36.29 m, spec 36.25 m) |
| Axes and units | metres, x forward from AP, y to port, z up from baseline; glTF y-up in the file |
| Included / excluded | Shell to the main deck (z = 4.287 m), flat transom, flat deck, bulb and both skegs. Forecastle, superstructure, tunnel opening and thruster units are not included. |
| Mesh checks | 26 200 triangles, closed, one shell, outward, no self-intersections (`validateHydroGeometry`) |
| Displacement at T = 2.787 m | 579.1 t against light ship 411.79 t + deadweight 169 t = 580.8 t (-0.3 %) |
| Waterline length / beam at T = 2.787 m | 34.89 m (spec 34.9) / 9.60 m (9.60) |
| Block coefficient | 0.605 against 0.626 in the older vessel.js description (-3 %; that file is approximate) |
| Display model | Hull surfaces differ by a median of 10 mm, 90th percentile 29 mm, at 86 sampled points |
| Not checked | Shell expansion not used; midship section DXF not overlaid; no independent hydrostatic table was found |
| Loading conditions | Light ship mass and CG from C-JOB weight calculation 000-002 rev 0 (CC BY-SA 4.0). Loaded case adds 169 t deadweight; its CG is assumed. |
| Regression | `tests/gunnerus-hull.test.mjs`, `tests/browser/gunnerus-views-smoke.html` |

A section modulus has not been read from the midship drawing, so the girder view shows shear force and bending moment, and stress only after the visitor enters I and c.
