import test from "node:test";
import assert from "node:assert/strict";
import {coolPropToolHTML} from "../src/tools/coolprop-tool.js";

test("CoolProp compact workspace retains all functional controls",()=>{
  const html=coolPropToolHTML({});
  for(const id of [
    "cp-fluid","cp-pressure-unit","cp-temperature-unit","cp-energy-unit","cp-entropy-unit","cp-book-basis",
    "cp-single-i1","cp-single-v1","cp-single-i2","cp-single-v2","cp-single-run",
    "cp-help-open","cp-export-csv","cp-export-json"
  ]){
    assert.match(html,new RegExp(`id="${id}"`),id+" missing");
  }
  assert.doesNotMatch(html,/coolprop-verified-badge/);
  assert.match(html,/coolprop-workspace-head/);
  assert.doesNotMatch(html,/tool-parity-banner/);
});

test("CoolProp workspace tabs remain complete after visual cleanup",()=>{
  const html=coolPropToolHTML({tab:"process"});
  for(const tab of ["single","batch","process","reference","explore"]){
    assert.match(html,new RegExp(`data-cp-tab="${tab}"`));
  }
  assert.match(html,/data-cp-tab="process" class="active"/);
});


test("CoolProp reference-table workspace exposes mapped course tables",()=>{
  const ammonia=coolPropToolHTML({fluid:"Ammonia",tab:"reference"});
  assert.match(ammonia,/id="cp-reference-table"/);
  assert.match(ammonia,/A-13/);
  assert.match(ammonia,/A-14/);
  assert.match(ammonia,/A-15/);
  assert.match(ammonia,/id="cp-reference-run"/);

  const water=coolPropToolHTML({fluid:"Water",tab:"reference"});
  for(const table of ["A-2","A-3","A-4","A-5"])assert.match(water,new RegExp(table));

  const r134a=coolPropToolHTML({fluid:"R134a",tab:"reference"});
  for(const table of ["A-10","A-11","A-12"])assert.match(r134a,new RegExp(table));
});


test("CoolProp reference presets expose correct per-fluid row semantics",()=>{
  const air=coolPropToolHTML({fluid:"Air",tab:"reference"});
  assert.match(air,/En temperatur per linje · K/);
  assert.match(air,/Referansetrykk 1 bar/);
  assert.match(air,/>300\n400\n600/);

  const ammonia=coolPropToolHTML({fluid:"Ammonia",tab:"reference"});
  assert.match(ammonia,/En temperatur per linje · °C/);
  assert.match(ammonia,/>-40\n-20\n0\n20/);
});

test("CoolProp diagram states declare their fixed engineering axis units",()=>{
  const ph=coolPropToolHTML({diagram:{visible:true,type:"ph",states:[{valuesSI:{P:1e5,H:1e5}}]}});
  assert.match(ph,/Akser: h i kJ\/kg · P i bar/);
  const ts=coolPropToolHTML({diagram:{visible:true,type:"ts",states:[{valuesSI:{T:300,S:1000}}]}});
  assert.match(ts,/Akser: s i kJ\/\(kg·K\) · T i °C/);
});


test("unmapped course fluids expose an explicitly native property table",()=>{
  const propane=coolPropToolHTML({fluid:"Propane",tab:"reference"});
  assert.match(propane,/Egenskapstabell/);
  assert.match(propane,/Native-TP · Egenskaper etter temperatur og trykk/);
  assert.match(propane,/CoolProps egen referanse/i);
  assert.doesNotMatch(propane,/Det finnes ingen tabell/);
});
