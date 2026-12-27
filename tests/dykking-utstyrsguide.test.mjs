import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {ITEMS,PACKS} from "../src/dykking/utstyrsguide-data.js";
import {SCENES} from "../src/dykking/bruk3d-scener.js";
import {guideHTML,stillOf} from "../src/dykking/utstyrsguide.js";

const DRAKT=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
const file=id=>new URL(`../assets/scenes/bruk-${id}.webp`,import.meta.url);

test("every piece and every fit check has a scene and a still picture",()=>{
  for(const id of [...ITEMS.map(item=>item.id),...DRAKT]){
    assert.ok(SCENES[id],`${id} har ingen scene`);
    assert.ok(existsSync(file(id)),`${id} har ikke stillbilde`);
  }
});

test("the page has one article per piece, a button to it and the four lists",()=>{
  const html=guideHTML();
  assert.equal(new Set(ITEMS.map(item=>item.id)).size,ITEMS.length);
  for(const {id} of ITEMS){
    assert.ok(html.includes(`id="dy-g-${id}"`),id);
    assert.ok(html.includes(`data-dyg-go="${id}"`),id);
    assert.ok(html.includes(stillOf(id)),id);
  }
  assert.equal(PACKS.length,4);
  assert.ok(!html.includes("undefined"));
});
