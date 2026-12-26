import test from "node:test";
import assert from "node:assert/strict";
import {norwegianMessage} from "../src/engineering/messages.js";
import {areaLoadsFromLines} from "../src/hydro/hull-loading.js";
import {pointWeightsFromLines} from "../src/hydro/point-loads.js";
import {validateHydroModel} from "../src/model/hull-surface-validator.js";

test("messages from the calculation core are shown in Norwegian, and unknown ones as they are",()=>{
  const message=run=>{try{run()}catch(error){return norwegianMessage(error)}throw Error("no error")};
  assert.equal(message(()=>areaLoadsFromLines("1,2")),"Dekkslast på linje 1: skriv t/m², x0, x1, y0, y1 og z.");
  assert.equal(message(()=>pointWeightsFromLines("1,2")),"Punktlast på linje 1: skriv masse, x, y og z.");
  const open={unitScaleToMeters:1,components:[{id:"a",name:"Skrog",geometry:{positions:[0,0,0,1,0,0,0,1,1],indices:[0,1,2]}}]};
  assert.match(validateHydroModel(open,{include:()=>true}).errors.map(norwegianMessage).join(),/3 åpne kanter/);
  assert.equal(norwegianMessage("Something new"),"Something new");
});
