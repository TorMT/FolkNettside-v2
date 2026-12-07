import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// V17: hver gym har sin egen mekanikk i mesterhallen. Trinnene er løst av en BFS-løser med spillmotorens regler,
// og spilt gjennom i nettleseren med ekte step()/interact() (se PR). Her sjekkes struktur og kartbygging.
const G = f => readFileSync(new URL("../games/siving-mon/" + f, import.meta.url), "utf8");
const SIG = { havbasseng: /[abc]/, hc_lab: /=/, smor_gym: /[\^v()nu\[\]]/, omega_gym: /[xyzwpqrXYZWPQR]/, berg_gym: /t/,
  aar_gym: /O/, nabla_gym: /[xX]|[yY]|[zZ]/, abakus_gym: /[\/\\]/ };
const LEVERS = { havbasseng: /[WV]/, hc_lab: /[VO]/, smor_gym: /a/, omega_gym: /1/, berg_gym: null, aar_gym: /C/, nabla_gym: /i/, abakus_gym: /i/ };

const src = G("js/data/gym-unique.js");
const UNI = JSON.parse(src.match(/const GYM_UNIQUE = \/\*DATA\*\/(.*?);\n/s)[1]);
const SOL = JSON.parse(src.match(/const GYM_UNIQUE_SOL = \/\*SOL\*\/(.*?);\n/s)[1]);

test("Siving-Mon unique master halls: eight gyms, three 13x11 stages each with their own mechanic", () => {
  assert.deepEqual(Object.keys(UNI).sort(), Object.keys(SIG).sort());
  for (const [id, stages] of Object.entries(UNI)) {
    assert.equal(stages.length, 3, id);
    stages.forEach((st, i) => {
      assert.equal(st.rows.length, 11, id + i);
      assert.ok(st.rows.every(r => r.length === 13), id + i);
      assert.equal(st.rows[5][0], "<"); assert.equal(st.rows[5][12], ">");
      assert.match(st.rows.join(""), SIG[id], `${id} ${i} mangler signaturmekanikken`);
      if (LEVERS[id]) assert.match(st.rows.join(""), LEVERS[id], `${id} ${i}`);
      assert.ok(SOL[id][i] >= 15, `${id} ${i} er for kort (${SOL[id][i]})`);
    });
    if (id === "berg_gym") for (const st of stages) {
      assert.ok(st.extra.loops.length >= 2);
      for (const l of st.extra.loops) for (const [x, y] of l.cells) assert.equal(st.rows[y][x], "t");
    }
  }
  // Mekanikkene skiller seg fra hverandre: ingen to gymer deler signatur
  const sigs = Object.entries(UNI).map(([id, s]) => id + ":" + [...new Set(s.flatMap(x => x.rows.join("").replace(/[.#<>]/g, "").split("")))].sort().join(""));
  assert.equal(new Set(sigs.map(s => s.split(":")[1])).size, 8);
});

test("Siving-Mon unique halls load after the puzzle engine and build into the gym maps", async () => {
  const html = G("index.html");
  assert.ok(html.indexOf('src="js/data/gym-unique.js"') > html.indexOf('src="js/data/gym-puzzles.js"'));
  assert.ok(html.indexOf('src="js/data/gym-unique.js"') < html.indexOf('src="js/game.js"'));
  const files = ["data/pack.js", "data/campaign.js", "rules.js", "data/items.js", "data/trainers.js", "data/dialogue.js", "data/sprites.js", "world.js", "data/maps.js", "data/gym-master.js", "data/gym-maps.js", "data/long-routes.js", "data/world-dress.js", "data/story.js", "data/gym-puzzles.js", "data/gym-unique.js"];
  const ctx = { performance: { now: () => 0 }, game: { save: { medals: [], flags: {}, party: [], bag: {}, beaten: [] } } }; vm.createContext(ctx);
  for (const f of files) vm.runInContext(G("js/" + f), ctx, { filename: f });
  const r = JSON.parse(vm.runInContext(`JSON.stringify(Object.keys(GYM_UNIQUE).map(id => { const m = getMap(id), st = UQ[id];
    const kinds = [...new Set(Object.values(m.objects).filter(o => o.uniq).map(o => o.uniq))].sort();
    return { id, stages: st.length, kinds, leader: !!Object.values(m.objects).find(o => o.trainer === GYM_INFO[id].gym),
      entry: m.tiles[st[0].oy + 5][st[0].ox] !== '#', reset: Object.values(m.objects).filter(o => o.talk === 'gym_master_reset').length,
      sign: Object.values(m.objects).some(o => o.type === 'sign' && String(o.text).includes(GYM_UNIQUE_INFO[id].title)) }; }))`, ctx));
  const want = { havbasseng: ["jetty", "sluse"], hc_lab: ["boiler", "pipe", "valve"], smor_gym: ["gir", "rbelt"], omega_gym: ["kbryter", "krets"],
    berg_gym: ["track"], aar_gym: ["chasm"], nabla_gym: ["portal"], abakus_gym: ["router"] };
  for (const g of r) {
    assert.equal(g.stages, 3, g.id); assert.ok(g.leader, g.id); assert.ok(g.entry, g.id); assert.equal(g.reset, 3, g.id); assert.ok(g.sign, g.id);
    assert.deepEqual(g.kinds, want[g.id], g.id);
  }
  // Steam: ventiler stenger damp; kretsporter følger paritet; vognene går rundt
  const t = JSON.parse(vm.runInContext(`(() => { const ms = mapState('omega_gym'), g = Object.values(getMap('omega_gym').objects).find(o => o.uniq === 'krets' && o.stage === 0);
    const before = g.open(); ms.sw['u0_k' + g.set[0]] = !ms.sw['u0_k' + g.set[0]]; const after = g.open();
    const c0 = [...uqCarts('berg_gym', 0, 0).keys()], c1 = [...uqCarts('berg_gym', 0, 1).keys()];
    const hs = uqSteamed('hc_lab', 0).size; const all = UQ.hc_lab[0].valves.map((v, i) => i);
    for (const i of all) mapState('hc_lab').sw['u0_v' + i] = UQ.hc_lab[0].valves[i].init;   // alle ventiler stengt
    return JSON.stringify({ flip: before !== after, carts: c0.join() !== c1.join() && c0.length === c1.length, steamClosed: uqSteamed('hc_lab', 0).size <= hs, srcOnly: uqSteamed('hc_lab', 0).size >= UQ.hc_lab[0].src.length }); })()`, ctx));
  assert.deepEqual(t, { flip: true, carts: true, steamClosed: true, srcOnly: true });
});
