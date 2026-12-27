import test from "node:test";
import assert from "node:assert/strict";
import {boxMesh} from "../src/hydro/fixtures.js";
import {hullBounds,solveLoadCase,t200Forces,t200Layout,t200PanelHTML,waterlineLength,hullResistanceCase} from "../src/engineering/hull-tools.js";
import {neutralTrim,submergedParts,submergedPanelHTML,volumeMoments} from "../src/engineering/submerged.js";
import {MUNIN_MODEL} from "../src/engineering/munin-model.js";
import {DPV_MODEL} from "../src/engineering/dpv-model.js";
import {muninHullDocument} from "./helpers/munin-hulls.mjs";
import {dpvDocument} from "./helpers/dpv-bodies.mjs";

const near=(actual,expected,tolerance,what)=>assert.ok(Math.abs(actual-expected)<=tolerance,what+": "+actual+" expected "+expected);
const barge={name:"b",unitScaleToMeters:1,components:[{id:"h",geometry:boxMesh({L:10,B:4,H:2}),metadata:{hydro:true}}]};

test("waterline length, wetted area and friction case come from the hull",async()=>{
  near(waterlineLength(barge,1),10,1e-9,"length");
  const c=await hullResistanceCase(barge,{draft:1,speedKnots:3});
  near(c.wettedSurface,10*4+2*(10+4)*1,.1,"wetted area");
  assert.equal(c.length,10);
  await assert.rejects(hullResistanceCase(barge,{draft:-1,speedKnots:3}));
});
test("a load case on a barge gives the hand-calculated draft and GM",async()=>{
  const result=await solveLoadCase(barge,{mass:41000,vcg:1000,lcg:0,tcg:0},{maxDraft:2});
  near(result.depth,1,1e-3,"draft");
  // KB + BM - KG = 0.5 + 16/12 - 1
  near(result.gmTransverse,.5+16/12-1,1e-3,"GM");
  near(result.heel,0,.05,"heel");near(result.trim,0,.05,"trim");
  await assert.rejects(solveLoadCase(barge,{mass:90000,vcg:1000},{maxDraft:2}),/høyst/);
  await assert.rejects(solveLoadCase(barge,{mass:"",vcg:1000},{maxDraft:2}),/massen/);
});
test("Munin: the example load floats upright on two hulls",async()=>{
  const munin=muninHullDocument();
  const result=await solveLoadCase(munin,MUNIN_MODEL.loadCase.example,{maxDraft:MUNIN_MODEL.hydro.maxDraft});
  assert.equal(result.failed,"");
  near(result.heel,0,.3,"heel");
  assert.ok(Math.abs(result.trim)<10&&result.gmTransverse>.5&&result.depth>.1&&result.depth<.3);
  near(hullBounds(munin).min[2],-.403,.002,"bottom");
});
test("four T200 give the published thrust along the angled axes",()=>{
  const part=(x,y)=>({geometry:{positions:[x-.01,y-.01,-.13,x+.01,y-.01,-.13,x,y+.02,-.13],indices:[0,1,2]},metadata:{viewerGroup:"Thrustere / T200 CW"}});
  const layout=t200Layout({components:[part(-.37,-.32),part(-.37,.32),part(.27,-.32),part(.27,.32)]});
  assert.equal(layout.length,4);
  const forward=t200Forces(layout,{thrust:51.5,reverse:40.2});
  near(forward.fx,4*51.5*Math.SQRT1_2,1e-6,"surge");near(forward.fy,0,1e-9,"sway");near(forward.mz,0,.2,"yaw");
  const side=t200Forces(layout,{thrust:51.5,reverse:40.2,mode:"side"});
  near(side.fy,4*40.2*Math.SQRT1_2,1e-6,"sway");near(side.fx,0,1e-9,"surge");
  assert.match(t200PanelHTML(layout,{volts:16,thrust:"",mode:"forward",inflow:0},{draft:-.22}).results,/4 av 4 thrustere/);
});
test("part of a closed mesh beyond a plane",()=>{
  const g=boxMesh({L:4,B:2,H:2}),list=[];
  for(let i=0;i<g.indices.length;i+=3)list.push([0,1,2].map(k=>Array.from(g.positions.slice(3*g.indices[i+k],3*g.indices[i+k]+3))));
  const x=list.flat().map(p=>p[0]),low=Math.min(...x);
  near(volumeMoments(list,{plane:low+1}).volume,12,1e-9,"above");
  near(volumeMoments(list,{plane:low+1,above:false}).volume,4,1e-9,"below");
});
test("DPV wholly submerged agrees with the project's own buoyancy figures",()=>{
  const parts=submergedParts(dpvDocument(),DPV_MODEL.submerged);
  const {mass,reference}=DPV_MODEL.submerged;
  near(parts.volume+parts.ballast.volume,(reference.mass+reference.net)/1025,.06e-3,"displaced volume with trim weight");
  const trim=neutralTrim(parts,{mass});
  near(trim.trim,.72,.05,"trim weight");
  near(trim.net,0,1e-9,"neutral");
  // With the centre of gravity where it must lie, there is no trimming couple.
  near(neutralTrim(parts,{mass,cgX:trim.wantedCgX}).couple,0,1e-9,"couple");
  assert.ok(neutralTrim(parts,{mass,cgX:trim.wantedCgX-.01}).couple>0,"centre of gravity forward of buoyancy pushes the nose down");
  assert.match(submergedPanelHTML(parts,DPV_MODEL.submerged,{water:"sea",mass,cgX:"330"}).results,/Trimmoment/);
});
