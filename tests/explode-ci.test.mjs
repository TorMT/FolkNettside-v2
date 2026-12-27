// The stored plans of how the repo's models come apart (scripts/plan_explode.mjs): no part may go through another.
// The check is worked out from the triangles, apart from the planner (src/model/explode-check.js).
import test from "node:test";
import assert from "node:assert/strict";
import {modelList,plannedLayout,storedPlanPath} from "../scripts/explode_models.mjs";
import {sceneModels,inputHash} from "../scripts/plan_explode.mjs";
import {checkExplode,longestSide} from "../src/model/explode-check.js";
import {createShow} from "../src/model/explode-show.js";
import {readFileSync} from "node:fs";

/** The planner's own tolerance: depth beyond the assembled state, as a share of the model's longest side. */
const TOLERANCE=.0025;
/**
 * Collisions that are known and not yet solved by the planner. They must not get worse; take the line out when
 * the plan is clean. {model:{pairs,depth (share of the longest side)}}
 */
const KNOWN={
  // The frame of the corking machine stays (context): caps, chutes and bottles leave about 12 mm into it.
  "builds/korkemagasin":{pairs:9,depth:.004}
};
const stored=new Map(sceneModels().map(item=>[item.model,item]));

for(const model of modelList()){
  const item=stored.get(model.path);
  if(!item)continue;
  test("nothing goes through anything when "+model.id+" comes apart",t=>{
    const plan=JSON.parse(readFileSync(new URL("../"+storedPlanPath(model),import.meta.url),"utf8"));
    assert.equal(plan.hash,inputHash(item),"The stored plan is out of date: run node scripts/plan_explode.mjs");
    const {parts,place,breaks,unknown}=plannedLayout(model);
    assert.deepEqual(unknown,[],"The plan names parts the model does not have");
    const result=checkExplode(parts,null,{place,samples:breaks.filter(v=>v>0&&v<1),grid:200,maxPoints:2500,
      tolerance:longestSide(parts)*TOLERANCE,deadline:40000});
    assert.ok(result.complete,"The check did not get through the model in time");
    const known=KNOWN[model.id]||{pairs:0,depth:0};
    const found=result.collisions.slice(0,8).map(c=>`${c.names[0]} x ${c.names[1]}: ${c.depth.toFixed(2)} at ${Math.round(c.value*100)} %`);
    assert.ok(result.collisions.length<=known.pairs&&result.worst<=known.depth*result.longest,
      `${result.collisions.length} pairs go through each other:\n${found.join("\n")}`);
    if(result.collisions.length)t.diagnostic(`${result.collisions.length} known pairs still collide`);
  });
}

// How the project pages show a plan: stages spread over the slider and, when it pays, the parts laid out in rows.
for(const model of modelList()){
  const item=stored.get(model.path);
  if(!item||!model.scene?.view||model.scene.context?.length)continue;
  for(const [screen,aspect] of [["a desktop",1.3],["a phone",1]])test("nothing goes through anything when "+model.id+" is shown on "+screen,t=>{
    const plan=JSON.parse(readFileSync(new URL("../"+storedPlanPath(model),import.meta.url),"utf8"));
    const {parts}=plannedLayout(model);
    const items=parts.map(part=>({box:boxOf(part.positions),legs:(plan.legs[part.id]||[]).map(([x,y,z,a,b])=>({d:[x,y,z],a,b}))}));
    const show=createShow(items,{view:model.scene.view,aspect});
    if(!show.fold)return t.skip("shown as planned");
    const at=new Map(parts.map((part,i)=>[part.id,i]));
    const result=checkExplode(parts,null,{place:(id,value,out)=>show.offset(at.get(id),value,out),grid:2000,maxPoints:1500,
      samples:Array.from({length:39},(_,i)=>(i+1)/40),tolerance:longestSide(parts)*TOLERANCE,deadline:60000});
    assert.ok(result.complete,"The check did not get through the model in time");
    assert.deepEqual(result.collisions.slice(0,8).map(c=>`${c.names[0]} x ${c.names[1]}: ${c.depth.toFixed(2)} at ${Math.round(c.value*100)} %`),[]);
  });
}

function boxOf(positions){
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<positions.length;i++){const k=i%3;min[k]=Math.min(min[k],positions[i]);max[k]=Math.max(max[k],positions[i])}
  return {min,max};
}
