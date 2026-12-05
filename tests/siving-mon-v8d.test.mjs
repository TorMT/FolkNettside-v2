// V8 D/F: sideoppdrag, minispill, prestasjoner, dekor, undergrupper og bosser er konsistente data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../games/siving-mon/", import.meta.url);
const load = (...files) => { const ctx = {}; vm.createContext(ctx); for (const f of files) vm.runInContext(readFileSync(new URL(f, root), "utf8").replace(/^const (\w+) =/gm, "var $1 ="), ctx); return ctx; };
const { V8D, V8D_PLACES } = load("js/data/v8d.js", "js/data/v8d-places.js");
const { SKINS, HELD_ITEMS, ACHIEVEMENTS } = load("js/data/v6.js");
const { SPECIES } = load("js/data/pack.js");

test("V8D: hvert anker har en fast plass, og hver plass hører til et anker", () => {
  assert.deepEqual(Object.keys(V8D.anchors).filter(id => !V8D_PLACES[id]), []);
  assert.deepEqual(Object.keys(V8D_PLACES).filter(id => !V8D.anchors[id]), []);
  const seen = new Set();
  for (const [id, [map, x, y]] of Object.entries(V8D_PLACES)) { const k = `${map}:${x},${y}`; assert.ok(!seen.has(k), `to ankere på ${k}`); seen.add(k); assert.equal(V8D.anchors[id].map, map); }
});

test("V8D: oppdragene peker på ankere, minispill og trenere som finnes, og gir lovlige belønninger", () => {
  const bad = [];
  const creative = new Set([...readFileSync(new URL("js/data/world-dress.js", root), "utf8").matchAll(/\['(creative_[a-z_]+)'/g)].map(m => m[1]));
  for (const q of V8D.quests) {
    assert.ok(q.steps.length >= 2, q.id);
    assert.equal(q.steps[0].action, "talk", `${q.id} starter med en samtale`);
    for (const s of q.steps) {
      if (s.at && !V8D.anchors[s.at]) bad.push(`${q.id}: anker ${s.at}`);
      for (const a of s.set || []) if (!V8D.anchors[a]) bad.push(`${q.id}: anker ${a}`);
      if (s.game && !V8D.games[s.game]) bad.push(`${q.id}: minispill ${s.game}`);
      if (s.trainer && !creative.has(s.trainer) && !V8D.trainers[s.trainer]) bad.push(`${q.id}: trener ${s.trainer}`);
      for (const l of s.dialogue || []) if (l.length > 130) bad.push(`${q.id}: for lang replikk`);
    }
    const r = q.reward;
    if (r.heldItem && !HELD_ITEMS[r.heldItem]) bad.push(`${q.id}: holdegjenstand ${r.heldItem}`);
    if (r.skin && !SKINS[r.skin]) bad.push(`${q.id}: drakt ${r.skin}`);
    if (r.decor && !V8D.decor[r.decor]) bad.push(`${q.id}: dekor ${r.decor}`);
    if (r.guild && !V8D.guilds.some(g => g.id === r.guild)) bad.push(`${q.id}: undergruppe ${r.guild}`);
  }
  assert.deepEqual(bad, []);
  assert.equal(V8D.quests.length, 37);
  assert.equal(V8D.guilds.length, 9);
});

test("V8D: minispillene har løsbare nivåer med fasit blant valgene", () => {
  for (const g of Object.values(V8D.games)) for (const L of g.levels) {
    const eng = L.engine || g.engine;
    if (eng === "choice") assert.ok(L.options.includes(L.answer), `${g.id}: ${L.prompt}`);
    if (eng === "sequence") assert.deepEqual([...L.cards].sort(), [...L.answer].sort(), g.id);
    if (eng === "grid") { const ch = (x, y) => L.grid[y][x]; assert.notEqual(ch(...L.start), "#"); assert.notEqual(ch(...L.goal), "#"); }
  }
});

test("V8D: prestasjoner kolliderer ikke med V6, aliasene peker på kanoniske, dekor og trenerlag finnes", () => {
  for (const id of Object.keys(V8D.achievements)) assert.ok(!ACHIEVEMENTS[id], `dobbel ID ${id}`);
  for (const [a, b] of Object.entries(V8D.alias)) assert.ok(V8D.achievements[b], `${a} → ${b}`);
  for (const d of Object.values(V8D.decor)) assert.ok(existsSync(new URL(d.img, root)), d.img);
  for (const t of [...Object.values(V8D.trainers), ...V8D.bosses]) for (const [sp] of t.team) assert.ok(SPECIES[sp], `art ${sp}`);
  for (const b of V8D.bosses) assert.ok(V8D_PLACES[b.at], b.id);
});

test("V14: fire grotter og sju sjeldne møter har faste plasser, og de sjeldne artene finnes", () => {
  assert.equal(V8D.v14.dungeons.length, 4); assert.equal(V8D.v14.rares.length, 7);
  for (const d of V8D.v14.dungeons) assert.ok(V8D_PLACES[d.at], d.id);
  const names = new Set(Object.values(SPECIES).map(s => s.name));
  for (const r of V8D.v14.rares) { assert.ok(V8D_PLACES[r.at], r.id); assert.ok(names.has(r.species), r.species); }
});
