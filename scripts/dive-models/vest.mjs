// Writes assets/models/dykking-vest.glb: a backplate and wing with a single cylinder.
//   DIVE_MODULES=<folder with node_modules> node scripts/dive-models/vest.mjs
import {join} from "node:path";
import {REPO, writeGlb} from "./body-lib.mjs";
import {rig} from "./rig.mjs";

await writeGlb(join(REPO, "assets/models/dykking-vest.glb"), rig());
