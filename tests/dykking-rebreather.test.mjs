import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {pageHTML} from "../src/dykking/rebreather.js";
import {PIECES,MODES,ONLY_IN,RELEASE,shownIn,piecesIn} from "../src/dykking/rebreather-data.js";
import {breathAt,PERIOD} from "../src/dykking/rebreather-scene.js";
import {DIVE_PARTS} from "../src/dykking/dykking-sections.js";

function meshNames(){
  const file=readFileSync(new URL("../assets/models/dykking-rebreather.glb",import.meta.url));
  return JSON.parse(file.subarray(20,20+file.readUInt32LE(12))).nodes.map(node=>node.extras.body);
}

test("the page is last in the portal and says what it must",()=>{
  assert.equal(DIVE_PARTS.at(-1),"rebreather");
  const html=pageHTML();
  for(const text of ["hypoksi","hyperoksi","CO2","Vann i kalken","Bailout","den modellen","dan.org"])assert.ok(html.includes(text),text);
  assert.doesNotMatch(html,/undefined|NaN|settpunkt/i);
  assert.ok(existsSync(new URL("../assets/scenes/dykking-rebreather.webp",import.meta.url)));
});

test("every part that can be pressed is in the model, in a mode where it is shown",()=>{
  const names=meshNames();
  for(const name of Object.keys(ONLY_IN))assert.ok(names.includes(name),name);
  for(const piece of PIECES)for(const mode of piece.modes)for(const name of piece.meshes){
    assert.ok(names.includes(name),name);assert.ok(shownIn(name,mode),`${piece.id} ${mode} ${name}`);
  }
  for(const [mode] of MODES)assert.ok(piecesIn(mode).length>1);
  assert.ok(!shownIn("Kalk","open")&&!shownIn("Sensorer","scr")&&shownIn("Bakplate","open"));
});

test("open circuit lets out gas by the pressure, the body uses the same at any depth",()=>{
  assert.deepEqual(RELEASE.map(row=>row.open),[40,60,80]);
  assert.deepEqual(new Set(RELEASE.map(row=>row.used)),new Set([1]));
});

test("the breath fills the counterlungs and moves one hose at a time",()=>{
  const out=breathAt(PERIOD*.48),inn=breathAt(PERIOD*.99);
  assert.ok(out.fill>.99&&inn.fill<.01);
  assert.equal(breathAt(PERIOD*.6).exhaled,breathAt(PERIOD*.9).exhaled);
  assert.equal(breathAt(PERIOD*.1).inhaled,breathAt(PERIOD*.4).inhaled);
});
