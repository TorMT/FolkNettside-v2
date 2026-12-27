import test from "node:test";
import assert from "node:assert/strict";
import * as S from "./helpers/sealing-shapes.mjs";
import {sealHull,sealedDocument,sealedSTL,worldSoup,edgeCounts} from "../src/model/hull-sealing.js";
import {validateHydroModel} from "../src/model/hull-surface-validator.js";
import {parseSTL} from "../src/model/parsers/stl.js";

/** Exact repairs must give the known volume within 0.5 %. */
function exact(mesh,volume,options){
  const before=structuredClone(mesh),result=sealHull(mesh,options);
  assert.deepEqual(mesh,before,"the source is not changed");
  assert.notEqual(result.status,"failed",result.errors.join("; "));
  assert.equal(result.method,"exact",result.steps.join(" | "));
  assert.deepEqual(edgeCounts(result.geometry.indices),{boundary:0,nonManifold:0});
  assert.ok(Math.abs(result.after.volume/volume-1)<.005,"volume "+result.after.volume+" expected "+volume);
  return result;
}
const said=(result,pattern)=>assert.ok(result.steps.some(step=>pattern.test(step)),result.steps.join(" | "));

test("unmerged vertices: a triangle soup is welded",()=>{
  said(exact(S.box(),80),/like punkter/);
  exact(S.wedge(),S.wedgeVolume());
  exact(S.wigley(),S.wigleyVolume());
  exact(S.sphere({n:96,m:48}),S.sphereVolume());
});
test("small gaps between surfaces are closed",()=>{
  said(exact(S.cracked(S.box(),.004),80),/Glipper/);
  exact(S.cracked(S.wigley({deck:false}),.0004),S.wigleyVolume());
});
test("surfaces meeting with different divisions (T-junctions)",()=>{
  exact(S.merge(S.box({skip:["z1"],n:4}),S.box({skip:["z0","x0","x1","y0","y1"],n:7})),80);
});
test("open deck, open transom and several openings are capped, and the new faces are marked",()=>{
  const deck=exact(S.box({skip:["z1"]}),80);
  assert.ok(Math.abs(deck.areaAdded-40)<1e-6);
  assert.equal(deck.before.volume,null);
  assert.ok(deck.newFaces.some(Boolean)&&deck.newFaces.some(x=>!x));
  assert.ok(Math.abs(exact(S.box({skip:["z1","x0"]}),80).areaAdded-48)<1e-6);
  assert.ok(Math.abs(exact(S.box({skip:["x0","x1"]}),80).areaAdded-16)<1e-6);
  exact(S.without(S.wedge(),p=>p[2]===2),S.wedgeVolume());
  exact(S.wigley({deck:false}),S.wigleyVolume());
  exact(S.without(S.sphere({n:96,m:48}),p=>p[2]>.9),S.sphereVolume()-Math.PI*.01*2.9/3);
});
test("duplicate faces and inner walls are removed",()=>{
  said(exact(S.merge(S.box(),S.box({skip:["x0","x1","y0","y1","z0"]})),80),/doble flater/);
  exact(S.merge(S.box({n:2}),S.box({L:5,n:2,skip:["x0","y0","y1","z0","z1"]})),80);
  exact(S.merge(S.box({L:5}),S.box({L:5,x:5})),80);
});
test("flipped parts and an inside-out file",()=>{
  said(exact(S.flipped(S.box(),3),80),/feil vei/);
  exact(S.flipped(S.box()),80);
});
test("half hulls are mirrored about the centre plane, unless that is turned off",()=>{
  const half=S.box({y:0,B:2,skip:["y0"]});
  const result=exact(half,80);
  assert.equal(result.mirrored,true);
  assert.ok(Math.abs(result.after.size[1]-4)<1e-9);
  exact(S.box({y:0,B:2,skip:["y0","z1"]}),80);
  assert.ok(exact(S.wigley({deck:false,sides:[1]}),S.wigleyVolume()).mirrored);
  const kept=sealHull(half,{mirror:false});
  assert.equal(kept.mirrored,false);
  assert.ok(Math.abs(kept.after.volume-40)<1e-6);
  // A full barge without deck is not a half hull.
  assert.equal(sealHull(S.box({skip:["z1"]})).halfHull,false);
});
test("thin-walled shells use the outer surface",()=>{
  const nested=S.merge(S.box(),S.flipped(S.box({L:9.8,B:3.8,D:1.8,x:.1,y:-1.9,z:.1})));
  said(exact(nested,80),/innvendig/);
  // Outer and inner skin joined by a rim at the deck edge.
  const outer=S.box({skip:["z1"]}),inner=S.flipped(S.box({L:9.6,B:3.6,D:1.8,x:.2,y:-1.8,z:.2,skip:["z1"]}));
  const rim=S.soup();
  const O=[[0,-2,2],[10,-2,2],[10,2,2],[0,2,2]],I=[[.2,-1.8,2],[9.8,-1.8,2],[9.8,1.8,2],[.2,1.8,2]];
  for(let k=0;k<4;k++)for(let s=0;s<4;s++){
    const at=(A,t)=>A[k].map((v,d)=>v+(A[(k+1)%4][d]-v)*t),n=rim.positions.length/3;
    rim.positions.push(...at(O,s/4),...at(O,(s+1)/4),...at(I,(s+1)/4),...at(I,s/4));
    rim.indices.push(n,n+1,n+2,n,n+2,n+3);
  }
  said(exact(S.merge(outer,inner,rim),80),/indre/);
});
test("overlapping bodies are rebuilt on a grid with stated resolution",()=>{
  for(const [mesh,volume] of [[S.merge(S.box({L:6}),S.box({L:6,x:4})),80],
    [S.merge(S.sphere({n:48,m:24}),S.sphere({n:48,m:24,x:1})),2*4.18879-Math.PI*5/12]]){
    const result=sealHull(mesh);
    assert.equal(result.status,"sealed",result.errors.join("; "));
    assert.equal(result.method,"voxel");
    assert.ok(result.resolution>0&&result.resolution<.2);
    said(result,/oppløsning/);
    assert.ok(Math.abs(result.after.volume/volume-1)<.015,"volume "+result.after.volume+" expected "+volume);
  }
});
test("a plain closed hull is left alone",()=>{
  const clean={positions:[0,0,0,1,0,0,0,1,0,0,0,1],indices:[0,2,1,0,1,3,1,2,3,0,3,2]};
  const result=sealHull(clean);
  assert.equal(result.status,"already");
  assert.equal(result.areaAdded,0);
});
test("the sealed document passes the hydrostatic check and exports as binary STL in metres",()=>{
  const source={format:"STL",sourceType:"local-import",unit:"millimeter",unitScaleToMeters:.001,components:[
    {id:"a",name:"Hull",geometry:{positions:S.box({skip:["z1"]}).positions.map(v=>v*1000),indices:S.box({skip:["z1"]}).indices},metadata:{hydro:true}}]};
  const soup=worldSoup(source,["a"]);
  const result=sealHull(soup),sealed=sealedDocument(source,["a"],result);
  assert.equal(validateHydroModel(sealed).passed,true);
  assert.equal(source.components[0].id,"a");
  const back=parseSTL(sealedSTL(result.geometry),"x.stl");
  assert.equal(back.components[0].geometry.positions.length/9,result.after.triangles);
});
test("200 000 triangles are sealed within a minute",{timeout:90000},()=>{
  const mesh=S.wigley({nx:500,nz:100,deck:false});
  assert.ok(mesh.indices.length/3>=198000);
  const start=performance.now();
  exact(mesh,S.wigleyVolume());
  assert.ok(performance.now()-start<60000,Math.round(performance.now()-start)+" ms");
});
