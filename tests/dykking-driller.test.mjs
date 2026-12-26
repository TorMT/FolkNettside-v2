import test from "node:test";
import assert from "node:assert/strict";
import {DRILLS,SESSION_DRILLS,drillHTML,createTimeline,sceneSVG,createParticles,mountDrills} from "../src/dykking/driller.js";
import {stateAt,dist} from "../src/dykking/driller-core.js";
import {buoyLitres,START,FILL,CAPACITY,smb} from "../src/dykking/driller-smb.js";
import {gasFor} from "../src/dykking/driller-andre.js";
import {faceSVG} from "../src/dykking/driller-maske.js";
import {pressureAt,volumeAt} from "../src/dykking/dive-physics.js";
import {SESSIONS} from "../src/dykking/ovelser-data.js";

const variants=DRILLS.flatMap(d=>d.variants.map(v=>({d,v,name:`${d.id}/${v.id}`})));
/** Every state of a variant in play order, finely sampled, going round once more into the first step. */
function walk(v,visit,samples=80){
  let from=v.steps[0].end;
  [...v.steps,v.steps[0]].forEach((step,i)=>{
    for(let k=0;k<=samples;k++)visit(stateAt(step,k/samples,from),i%v.steps.length,k,from);
    from=step.end;
  });
}
const flatten=(value,out=[])=>{if(typeof value==="number")out.push(value);else if(value&&typeof value==="object")Object.values(value).forEach(x=>flatten(x,out));return out};
const draw=(d,state,clock=1.3,narrow=false)=>d.draw(state,{clock,narrow,uid:"t"});

test("every session has drills and every step has a name and two sentences",()=>{
  assert.deepEqual(Object.keys(SESSION_DRILLS),SESSIONS.map(s=>s.id));
  for(const list of Object.values(SESSION_DRILLS))for(const id of list)assert.ok(DRILLS.some(d=>d.id===id),id);
  for(const {d,v,name} of variants){
    assert.ok(v.steps.length>=4,name);
    v.steps.forEach((s,i)=>{
      for(const text of [s.name,s.gjor,s.skjer])assert.ok(text?.length>2,`${name} ${i}`);
      assert.ok(!/[!–—]/.test(s.gjor+s.skjer),`${name} ${i}`);
      assert.equal(draw(d,s.end).focus.length,v.steps.length,`${name} has a ring for every step`);
    });
  }
});

test("the timeline goes from step to step without jumps",()=>{
  for(const {v,name} of variants){
    let last=null;
    v.steps.reduce((from,step,i)=>{
      assert.deepEqual(flatten(stateAt(step,0,from)),flatten(from),`${name} step ${i} starts where the last one ended`);
      return step.end;
    },v.steps[0].end);
    // The wrap from the last step to the first is hidden by a dip, so only the steps in order are walked.
    let from=v.steps[0].end;
    for(const step of v.steps){
      for(let k=0;k<=200;k++){
        const now=flatten(stateAt(step,k/200,from)).filter(Number.isFinite);
        if(last&&last.length===now.length)now.forEach((x,j)=>assert.ok(Math.abs(x-last[j])<14,`${name} ${step.name} moved ${Math.abs(x-last[j])}`));
        last=now;
      }
      from=step.end;
    }
  }
});

test("a hand that holds something is at it, in every frame",()=>{
  let checked=0;
  for(const {d,v,name} of variants)walk(v,(state,i,k)=>{
    for(const narrow of [false,true])for(const [hand,object,what] of draw(d,state,k*.37,narrow).held){
      checked++;
      assert.ok(dist(hand,object)<16,`${name} ${v.steps[i].name} ${what}: ${dist(hand,object).toFixed(1)}`);
    }
  });
  assert.ok(checked>1000);
});

test("gas sharing: the donor's regulator ends in the receiver's mouth and both breathe from one",()=>{
  const d=DRILLS.find(x=>x.id==="gassdeling"),steps=d.variants[0].steps;
  for(const step of steps.slice(3))for(const clock of [0,1,2.7,4]){
    const [giver,receiver]=draw(d,step.end,clock).divers;
    assert.ok(dist(giver.main,receiver.mouth)<1,step.name);
  }
  for(const step of steps.slice(4)){const [giver]=draw(d,step.end).divers;assert.ok(dist(giver.backup,giver.mouth)<1,step.name)}
});

test("a regulator is in the mouth or the diver lets small bubbles out",()=>{
  for(const {d,v,name} of variants)walk(v,(state,i,k)=>{
    const out=draw(d,state,k*.2);
    for(const diver of out.divers)if(!diver.breathing)assert.ok(out.emit.some(e=>e.rate>0&&dist([e.x,e.y],diver.mouth)<1),`${name} ${v.steps[i].name}`);
  },20);
});

test("the buoy follows Boyle's law",()=>{
  for(const depth of [9,7,5,3,0]){
    assert.ok(Math.abs(buoyLitres(depth)*pressureAt(depth)-FILL*pressureAt(START))<1e-6,String(depth));
    assert.equal(buoyLitres(depth),volumeAt(FILL*pressureAt(START),depth));
  }
  assert.ok(buoyLitres(0)<=CAPACITY);
  const steps=smb.steps;let from=smb.base,last=0;
  for(const step of DRILLS.find(x=>x.id==="smb").variants[0].steps){
    for(let k=0;k<=30;k++){
      const state=stateAt(step,k/30,from),out=draw(smb,state);
      if(state.fill===FILL){assert.equal(out.litres,buoyLitres(out.depth));assert.ok(out.litres>=last-1e-9);last=out.litres}
    }
    from=step.end;
  }
  assert.ok(steps.length===6&&last>6);
});

test("vest gas on the line expands on the way up and ends neutral",()=>{
  const v=DRILLS.find(x=>x.id==="linje").variants[0],[start,up,dump,higher,done]=v.steps.map(s=>s.end);
  const litres=s=>volumeAt(s.gas,s.depth);
  assert.equal(litres(start),6);assert.ok(litres(up)>litres(start));assert.ok(Math.abs(litres(dump)-6)<1e-6);
  assert.ok(litres(higher)>6);assert.equal(done.depth,6);assert.equal(done.gas,gasFor(6,6));
});

test("the water in the mask stays level and leaves under the lower edge",()=>{
  const [,,up,clear]=DRILLS.find(x=>x.id==="maske").variants[0].steps;
  const face=faceSVG(up.end,0);
  assert.ok(face.tilt<-25);
  assert.ok(face.lowest[1]===face.low&&face.level<face.low&&face.level>face.high);
  assert.equal(clear.end.water,0);
});

test("the timeline steps, jumps and wraps",()=>{
  const steps=DRILLS[0].variants[0].steps,line=createTimeline(steps);
  assert.equal(line.index,0);
  line.advance(60);assert.equal(line.index,1);
  const before=line.state();line.select(3);assert.deepEqual(line.state(),before);
  line.finish();assert.deepEqual(line.state(),steps[3].end);
  line.next();assert.equal(line.index,0);assert.equal(line.fade,0);
  line.setPlaying(false);line.advance(60);assert.equal(line.index,0);
});

test("markup has the steps and controls, and pictures have no broken numbers",()=>{
  for(const id of Object.keys(SESSION_DRILLS)){
    const html=drillHTML(id);
    for(const part of ["data-dr-step","Forrige","Neste","0,5×","<svg"])assert.ok(html.includes(part),`${id} ${part}`);
    assert.ok(!/NaN|undefined|Infinity/.test(html),id);
  }
  assert.equal(drillHTML("nope"),"");
  for(const {d,v,name} of variants)for(const [i,step] of v.steps.entries())for(const narrow of [false,true])
    assert.ok(!/NaN|undefined|Infinity/.test(sceneSVG(d,step.end,{narrow,step:i,clock:7.3}).body),`${name} ${i}`);
  const p=createParticles(-100);for(let i=0;i<300;i++)p.step(.05,[{id:"a",x:0,y:0,rate:20,size:5}]);
  assert.ok(p.size>0&&p.size<=260);
  assert.equal(typeof mountDrills({querySelectorAll:()=>[]}),"function");
});
