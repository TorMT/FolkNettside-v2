import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {projectScene} from "../src/projects/scene-config.js";
import {chainAt,assemblyPlan,buildMoves,direction,offsetAt,stackAxis,mainAxis,matchParts,stepAmount,isFastener,ramp} from "../src/projects/scene-assembly.js";

const box=(name,centre,size,label="")=>({name,label,min:centre.map((v,i)=>v-size[i]/2),max:centre.map((v,i)=>v+size[i]/2)});
const at=(plan,i,value=1)=>offsetAt(plan[i],value);
const projects=JSON.parse(readFileSync(new URL("../data/projects.json",import.meta.url),"utf8"));
const motionOf=steps=>projectScene({slug:"x",scene:{build:"x",motion:[{title:"T",steps}]}}).motion;

test("a motion keeps the steps it understands and drops the rest",()=>{
  const [motion]=motionOf([
    {parts:["a"],turn:["x",.5]},{parts:["a"],swing:["-y",20],pivot:"pin",from:0,to:.5},{parts:["a"],move:[1,0,0],in:true},
    {parts:["a"],advance:true},{parts:["a"],beam:["z",100]},{parts:["a"],turn:["auto",1],pivot:[0,0,0]},
    null,{parts:[],turn:["x",1]},{parts:["a"]},{parts:["a"],turn:["q",1]},{parts:["a"],turn:["x",99]},{parts:["a"],move:[1,2]},
    {parts:["a"],move:[1,0,0],from:.6,to:.4},{parts:["a"],move:[1,0,0],turn:["x",1]},{parts:["<script>"],move:[1,0,0]},{parts:["a"],spin:[1]}
  ]);
  assert.deepEqual(motion.steps.map(step=>step.kind),["turn","swing","move","advance","beam","turn"]);
  assert.deepEqual(motion.steps[1].axis,[0,-1,0]);
  assert.equal(motion.steps[1].pivot,"pin");
  assert.equal(motion.seconds,5);
  assert.equal(motionOf([{parts:["a"]}]).length,0);
  assert.deepEqual(projectScene({slug:"x",scene:{build:"x",motion:{title:"T"}}}).motion,[]);
  assert.deepEqual(projectScene({slug:"x",scene:{build:"x",assembly:[{parts:["a"],move:[0,0,5]},{parts:["a"],move:"up"}]}}).assembly,[{parts:["a"],move:[0,0,5],from:0,to:1}]);
});

test("every part a motion in the data names is in its model, and no step was dropped",()=>{
  for(const project of projects){
    const scene=projectScene(project),raw=project.scene?.motion;
    if(!raw)continue;
    assert.equal(scene.motion.length,raw.length,project.slug);
    const file=readFileSync(new URL("../"+scene.model.slice(2),import.meta.url));
    const names=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString("utf8")).nodes.map(node=>({name:node.extras?.body||node.name||""}));
    scene.motion.forEach((motion,i)=>{
      assert.equal(motion.steps.length,raw[i].steps.length,project.slug+" "+motion.title);
      for(const wanted of [...motion.steps.flatMap(step=>step.parts),...motion.ghost,...(Array.isArray(motion.mark)?motion.mark:[]),...scene.context,...motion.steps.map(step=>step.pivot).filter(p=>typeof p==="string")])
        assert.ok(matchParts(names,[wanted]).length,`${project.slug}: no part "${wanted}"`);
    });
  }
});

test("build steps are undone in reverse, along the side each part was fitted from",()=>{
  assert.deepEqual(direction("+z"),[0,1,0]);
  assert.deepEqual(direction("-y"),[0,0,1]);
  assert.equal(direction("up"),null);
  const moves=buildMoves({build:{steps:[{moves:[{add:["board"],on:["case"],from:"+z"}]},{moves:[{add:["lid"],on:["case"],from:"+z"},{add:["screw"],on:["lid"],from:"+z",by:"screw"}]}]}});
  const parts=[box("case",[0,0,0],[1,.4,1]),box("board",[0,0,0],[.8,.05,.8]),box("lid",[0,.25,0],[1,.1,1]),box("screw",[.4,.25,.4],[.05,.2,.05])];
  const plan=assemblyPlan(parts,{moves});
  assert.deepEqual(at(plan,0),[0,0,0]);
  const low=i=>parts[i].min[1]+at(plan,i)[1],high=i=>parts[i].max[1]+at(plan,i)[1];
  assert.ok(low(1)>parts[0].max[1],"the board is clear of the case");
  assert.ok(low(2)>high(1),"the lid ends above the board");
  assert.ok(at(plan,3)[1]>at(plan,2)[1],"the screw is out of the lid");
  // The screw leaves first, then the lid, then what was under it.
  const start=i=>Math.min(...plan[i].map(leg=>leg.a));
  assert.ok(start(3)<start(2)&&start(2)<start(1));
  assert.deepEqual(at(plan,2,0),[0,0,0]);
});

test("without build steps the shapes decide the axis and the order",()=>{
  const parts=[box("base",[0,-.2,0],[1.4,.1,2]),box("pcb",[0,0,0],[1.3,.02,1.8]),box("chip",[.3,.04,.3],[.1,.06,.1]),box("lid",[0,.2,0],[1.4,.1,2]),
    box("screw-1",[.6,.2,.9],[.07,.3,.07],"Skrue M2")];
  assert.equal(stackAxis(parts),1);
  assert.ok(isFastener(parts[4])&&!isFastener(parts[1])&&!isFastener({name:"minute-hand"}));
  const plan=assemblyPlan(parts);
  assert.ok(at(plan,0)[1]<=0&&at(plan,3)[1]>at(plan,1)[1],"the layers keep their order");
  assert.deepEqual(at(plan,2),at(plan,1),"a small part stays on its board");
  assert.ok(at(plan,4)[1]>at(plan,3)[1],"the screw goes first and furthest");
  for(const i of [0,1,3])assert.equal(at(plan,i)[0],0);
  // Flat tiles beside each other come apart in their own plane.
  const tiles=[box("a",[-.5,0,-.5],[1,.1,1]),box("b",[.5,0,-.5],[1,.1,1]),box("c",[-.5,0,.5],[1,.1,1]),box("d",[.5,0,.5],[1,.1,1])];
  const spread=assemblyPlan(tiles);
  assert.ok(at(spread,0)[0]<0&&at(spread,1)[0]>0&&at(spread,2)[2]>0);
  assert.equal(at(spread,0)[1],0);
});

test("parts can be moved by hand, found by name, and turned about their own axis",()=>{
  const parts=[box("caps[10]",[0,0,0],[.1,.1,.1]),box("caps[2]",[0,0,0],[.1,.1,.1]),box("cap",[0,0,0],[.1,.1,.1])];
  assert.deepEqual(matchParts(parts,["caps"]),[1,0]);
  assert.deepEqual(matchParts(parts,["caps[0..5]"]),[1]);
  assert.deepEqual(matchParts(parts,["cap"]),[2]);
  assert.deepEqual(at(assemblyPlan(parts,{overrides:[{parts:["cap"],move:[0,1,0]}]}),2),[0,1,0]);
  assert.deepEqual(mainAxis(box("propeller",[0,0,0],[.07,.23,.24])),[1,0,0]);
  assert.deepEqual(mainAxis(box("shaft",[0,0,0],[.5,.02,.02])),[1,0,0]);
  assert.equal(ramp(.5,0,1),.5);
  const move={kind:"move",from:.1,to:.5};
  assert.equal(stepAmount(move,0),0);
  assert.equal(stepAmount(move,.7),1);
  assert.equal(stepAmount(move,1),0);
  assert.equal(stepAmount({...move,in:true},0),1);
  assert.equal(stepAmount({...move,in:true},.7),0);
  assert.equal(stepAmount({...move,stay:true},1),1);
  assert.equal(stepAmount({kind:"move",from:0,to:1,repeat:4},.375),.5);
  assert.equal(stepAmount({kind:"advance",from:0,to:1},.25),.25);
  assert.deepEqual(chainAt(5,2.25),{at:2,t:.75,out:0,gone:false});
  assert.deepEqual(chainAt(1,1.5),{at:0,t:0,out:.5,gone:false});
  assert.equal(chainAt(0,3).gone,true);
});
