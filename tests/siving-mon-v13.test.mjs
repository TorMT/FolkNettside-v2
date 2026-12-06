// V13: nye artsnavn med kompatibilitet. Alle 139 arter får unikt nytt navn, og gamle navn virker fortsatt som oppslag.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const root = new URL("../games/siving-mon/", import.meta.url);
const load = (store, ...files) => { const ctx = { localStorage: { getItem: () => store } }; vm.createContext(ctx); for (const f of files) vm.runInContext(readFileSync(new URL(f, root), "utf8").replace(/^const (\w+) =/gm, "var $1 ="), ctx); return ctx; };
test("V13: nye artsnavn er standard, gamle navn er alias, og klassisk visning er mulig", () => {
  const c = load(null, "js/data/pack.js", "js/data/v13.js", "js/v13/names.js");
  const ids = Object.keys(c.V13.names);
  assert.equal(ids.length, 139);
  for (const id of ids) {
    const [oldName, newName] = c.V13.names[id];
    assert.equal(c.SPECIES[id].name, newName);
    assert.equal(c.ID[oldName], c.SPECIES[id].id); if (!ids.some(j => c.V13.names[j][0] === newName)) assert.equal(c.ID[newName], c.SPECIES[id].id);
  }
  const k = load(JSON.stringify({ speciesNames: "klassisk" }), "js/data/pack.js", "js/data/v13.js", "js/v13/names.js");
  assert.equal(k.SPECIES[104].name, "Krillo"); assert.equal(k.ID.Krillik, 104);
});
