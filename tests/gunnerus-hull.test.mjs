// The closed calculation hull of R/V Gunnerus against numbers that were not used to build it
// (data set shiplab/gunnerus: specification, lines plan table and weight calculation).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {readHull} from "./helpers/gunnerus-hull.mjs";
import {validateHydroModel} from "../src/model/hull-surface-validator.js";
import {analyzePreparedHydro,prepareHydroModel,solvePreparedWaterlineForVolume} from "../src/hydro/hydrostatics.js";
import {hullForm} from "../src/hydro/hull-form.js";
import {gzCurve} from "../src/hydro/gz.js";
import {integrateModelHullPressure} from "../src/hydro/pressure-integration.js";
import {projectPressureToBeam} from "../src/structure/hydro-beam-transfer.js";
import {solveHullGirder} from "../src/structure/hull-girder.js";
import {parseGirderStations} from "../src/structure/girder-profiles.js";
import {idealBollardThrustKn,vesselGirderForm,vesselResistance,weightStationsText} from "../src/engineering/vessel-panels.js";

const config=JSON.parse(fs.readFileSync(new URL("../data/gunnerus-model.json",import.meta.url)));
const hull=readHull();
const model={components:[{id:"hull",name:"hull",geometry:{positions:hull.positions,indices:hull.indices},metadata:{hydro:true}}]};
const prepared=prepareHydroModel(model);
const near=(actual,expected,percent,label)=>
  assert.ok(Math.abs(actual-expected)<=Math.abs(expected)*percent/100,`${label}: ${actual}, expected ${expected} within ${percent} %`);
const extent=axis=>{const values=Array.from(hull.positions).filter((_,i)=>i%3===axis);return [Math.min(...values),Math.max(...values)]};

test("the Gunnerus hull is small and passes the site's own hull check",()=>{
  assert.ok(fs.statSync(new URL("../data/engineering/gunnerus-hull.glb",import.meta.url)).size<500_000);
  const result=validateHydroModel(model);
  assert.equal(result.passed,true,result.errors.join("; "));
  near(extent(1)[1]-extent(1)[0],9.6,.5,"moulded breadth");
  near(extent(2)[1],4.29,.5,"depth to main deck");
});

test("displacement and waterline length agree with the ship's data at the design draught",()=>{
  const at=analyzePreparedHydro(prepared,2.787);
  near(at.volume*1.025,411.79+169,2,"light ship plus deadweight");
  near(hullForm(model.components[0].geometry,2.787).length,34.9,1,"waterline length");
});

test("both load cases float at their stated draught, and GZ solves at every angle",()=>{
  for(const item of config.hydro.cases){
    const solved=solvePreparedWaterlineForVolume(prepared,item.massTonnes/1.025,{minWaterline:1,maxWaterline:4.2});
    near(solved.waterline,item.draft,.2,item.id+" draught");
    const curve=gzCurve(model,{targetVolume:item.massTonnes/1.025,kg:item.cg[2],minHeel:-50,maxHeel:50,step:5});
    assert.equal(curve.length,21);
    assert.ok(curve.find(point=>point.heelDeg===20).gz>0,item.id+" rights itself at 20 degrees");
  }
  // The loaded case is assumed to float level: its LCG is the centre of buoyancy.
  const loaded=config.hydro.cases.find(item=>item.id==="loaded");
  near(loaded.cg[0],analyzePreparedHydro(prepared,loaded.draft).centerOfBuoyancy[0],.1,"LCG against LCB");
});

test("the weight groups add up to the light ship and the loaded case",()=>{
  const {groups,deadweight}=config.vessel.weights,light=config.hydro.cases[0];
  const sum=(list,f)=>list.reduce((total,item)=>total+f(item),0);
  near(sum(groups,g=>g[1]),light.massTonnes,.01,"light mass");
  near(sum(groups,g=>g[1]*g[2])/light.massTonnes,light.cg[0],.05,"light LCG");
  for(const [name,,lcg,aft,forward] of groups)near((aft+forward)/2,lcg,.5,name+" extent is centred");
  near(light.massTonnes+deadweight.massTonnes,config.hydro.cases[1].massTonnes,.01,"loaded mass");
  const bounds={min:[extent(0)[0],0,0],max:[extent(0)[1],0,0]};
  const rows=parseGirderStations(weightStationsText(config.vessel,{xMin:bounds.min[0],xMax:bounds.max[0]}),{kind:"mass"});
  near(sum(rows,r=>(r.x1-r.x0)*r.tonnesPerM),config.hydro.cases[1].massTonnes,.01,"mass along the ship");
});

test("the girder gives shear force and bending moment that close at both ends",()=>{
  const bounds={min:[extent(0)[0],0,0],max:[extent(0)[1],0,0]};
  const form=vesselGirderForm(config,bounds,{eGpa:210});
  const pressure=integrateModelHullPressure(model,{waterline:form.pressureDraft,densityKgM3:1025,sections:24,maxTriangles:160000});
  const range={xMin:bounds.min[0],xMax:bounds.max[0]};
  for(const segments of [12,20,30,40]){
    const girder=solveHullGirder({...range,buoyancyTransfer:projectPressureToBeam(pressure,range),supportModel:form.supportModel,
      hullMassTonnes:Number(form.hullMassTonnes),hullCG:form.cg,E:210e9,I:1,extremeFiberM:1,segments,
      massStations:parseGirderStations(form.massProfileText,{kind:"mass"})});
    const largest=key=>Math.max(...girder.field.map(point=>Math.abs(point[key])));
    assert.ok(largest("momentNm")>1e6&&largest("momentNm")<4e6);
    assert.ok(Math.abs(girder.field.at(-1).momentNm)<largest("momentNm")*1e-3);
    assert.ok(Math.abs(girder.field.at(-1).shearN)<largest("shearN")*.02);
  }
});

test("resistance uses the hull's own length and area, and the thrust bound is momentum theory",()=>{
  const {form,rows}=vesselResistance(model.components[0].geometry,{draft:2.793,speedsKnots:[8,10,11],fpX:config.vessel.hull.fpX});
  near(form.wettedSurface,424,3,"wetted area");
  assert.ok(form.bulbArea>.5&&form.bulbArea<1.5);
  for(const row of rows)assert.ok(row.totalKn>row.frictionKn&&row.powerKw>0);
  assert.ok(rows[2].powerKw>rows[1].powerKw&&rows[1].powerKw>rows[0].powerKw);
  near(idealBollardThrustKn(500,1.9),113,1,"ideal bollard thrust");
});

test("the five calculations are open for Gunnerus, and the licence is named",()=>{
  for(const name of ["model","hydro","structure","resistance","propulsion"])
    assert.equal(config.analysisCapabilities[name].enabled,true,name);
  assert.match(config.vessel.credit,/CC BY-NC 4\.0/);
});
