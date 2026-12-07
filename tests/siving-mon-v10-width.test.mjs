// V10.1 breddekrav: flyttelisten er entydig og modulen lastes etter alle moduler som legger objekter på Trondheim.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const root = new URL("../games/siving-mon/", import.meta.url);
test("V10.1: breddemodulen er entydig og lastes sist", () => {
  const html = readFileSync(new URL("index.html", root), "utf8"), src = readFileSync(new URL("js/v10/width-qol.js", root), "utf8");
  const pos = f => html.indexOf(`src="${f}"`);
  for (const f of ["js/v8d.js", "js/v9/maps-v9.js", "js/v10/map-qol.js", "js/v10/terrain-qol.js", "js/v9/systems-rt.js"]) assert.ok(pos(f) > 0 && pos(f) < pos("js/v10/width-qol.js"), f);
  const moves = [...src.matchAll(/\[\[(\d+), (\d+)\], \[(\d+), (\d+)\]/g)].map(m => [m[1] + "," + m[2], m[3] + "," + m[4]]);
  assert.ok(moves.length >= 25);
  const from = moves.map(m => m[0]), to = moves.map(m => m[1]);
  assert.equal(new Set(from).size, from.length); assert.equal(new Set(to).size, to.length);
  for (const t of to) assert.ok(!from.includes(t), "mål er også en kilde: " + t);
});

test("Mesterhallene: tre trinn per gym, løsbare data og riktig lasterekkefølge", () => {
  const src = readFileSync(new URL("js/data/gym-master.js", root), "utf8"), html = readFileSync(new URL("index.html", root), "utf8");
  assert.ok(html.indexOf('src="js/data/gym-master.js"') > 0 && html.indexOf('src="js/data/gym-master.js"') < html.indexOf('src="js/data/gym-maps.js"'));
  const GM = JSON.parse(src.match(/const GYM_MASTER = (.*?);\n/s)[1]), SOL = JSON.parse(src.match(/const GYM_MASTER_SOL = (.*?);\n/s)[1]);
  assert.equal(Object.keys(GM).length, 8);
  for (const [id, stages] of Object.entries(GM)) {
    assert.equal(stages.length, 3, id);
    for (const [i, rows] of stages.entries()) {
      assert.ok(rows.every(r => r.length === rows[0].length), id + i);
      assert.equal(rows.filter(r => r[0] === '<').length, 1); assert.equal(rows.filter(r => r[r.length - 1] === '>').length, 1);
      assert.ok(SOL[id][i] >= 12, `${id} trinn ${i} er for kort (${SOL[id][i]})`);
      const flat = rows.join(''); assert.equal((flat.match(/C/g) || []).length, (flat.match(/P/g) || []).length);
    }
  }
});

test("Lange ruter: fem rutekart med dører i begge ender og feltbarrierer i full bredde", () => {
  const src = readFileSync(new URL("js/data/long-routes.js", root), "utf8"), html = readFileSync(new URL("index.html", root), "utf8");
  assert.ok(html.indexOf('src="js/data/long-routes.js"') > html.indexOf('src="js/data/gym-maps.js"'));
  const rows = JSON.parse(src.match(/const LONG_ROUTE_ROWS = (.*?);\n/s)[1]);
  assert.deepEqual(Object.keys(rows).sort(), ["r11", "r12", "r3", "r9", "rob"]);
  for (const [id, r] of Object.entries(rows)) {
    const flat = r.join(""), len = Math.max(r.length, r[0].length);
    assert.ok(len >= 54, `${id} er for kort (${len})`);
    assert.equal((flat.match(/@/g) || []).length, 1); assert.equal((flat.match(/%/g) || []).length, 1);
    assert.ok((flat.match(/t/g) || []).length >= 4, id + " trenere"); assert.ok((flat.match(/,/g) || []).length >= 40, id + " høyt gress");
    // hver barriere går over hele bredden (rad i vertikale ruter, kolonne i horisontale)
    const lines = r.length > r[0].length ? r : r[0].split("").map((_, x) => r.map(row => row[x]).join(""));
    for (const ch of "~EOMRYU") for (const line of lines) if (line.includes(ch)) assert.match(line, new RegExp(`^T[${ch}]+T$`), `${id}: ${line}`);
  }
});
