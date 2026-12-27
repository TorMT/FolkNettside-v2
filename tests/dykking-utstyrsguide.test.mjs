import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {GROUPS,ITEMS,PACKS} from "../src/dykking/utstyrsguide-data.js";
import {SCENES} from "../src/dykking/bruk3d-scener.js";
import {stillOf} from "../src/dykking/utstyrsguide.js";
import {pageHTML} from "../src/dykking/utstyr.js";

const DRAKT=["drakt-huk","drakt-arme-opp","drakt-kryss","drakt-ventil","drakt-boy"];
const file=id=>new URL(`../assets/scenes/bruk-${id}.webp`,import.meta.url);

test("every piece and every fit check has a scene and a still picture",()=>{
  for(const id of [...ITEMS.map(item=>item.id),...DRAKT]){
    assert.ok(SCENES[id],`${id} har ingen scene`);
    assert.ok(existsSync(file(id)),`${id} har ikke stillbilde`);
  }
});

test("the page has a tab per group, one article per piece, a button to it and the four lists",()=>{
  const html=pageHTML();
  assert.equal(new Set(ITEMS.map(item=>item.id)).size,ITEMS.length);
  for(const id of ["dykker",...GROUPS.map(group=>group.id),"pakker"])assert.ok(html.includes(`data-dy-tab="${id}"`),id);
  for(const {id} of ITEMS){
    assert.ok(html.includes(`id="dy-g-${id}"`),id);
    assert.ok(html.includes(`data-dyg-go="${id}"`),id);
    assert.ok(existsSync(new URL(`../${stillOf(id)}`,import.meta.url)),id);
  }
  // Each group starts with one piece showing.
  assert.equal(html.split("data-dyg-item=").length-1,ITEMS.length);
  assert.equal([...html.matchAll(/<article class="dy-utstyrsguide-item"[^>]*?hidden>/g)].length,ITEMS.length-GROUPS.length);
  assert.equal(PACKS.length,4);
  assert.ok(!html.includes("undefined"));
});
