import test from "node:test";
import assert from "node:assert/strict";

const box=(id,size,z0)=>{
  const [x,y,z]=[size,1,1],p=[[0,0,z0],[x,0,z0],[x,y,z0],[0,y,z0],[0,0,z0+z],[x,0,z0+z],[x,y,z0+z],[0,y,z0+z]].flat();
  return {id,name:id,unitScaleToMeters:1,components:[{id:"hull",name:"hull",type:"component",metadata:{},geometry:{positions:p,
    indices:[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]}}]};
};

test("an answer always belongs to the model that was asked about, also when models are switched during a calculation",async()=>{
  // The real worker code, with answers that come later and one message at a time.
  const scope={postMessage:null,onmessage:null};
  globalThis.self=scope;
  await import("../src/hydro/hydro-worker.js");
  globalThis.Worker=class{
    constructor(){this.queue=[];scope.postMessage=data=>setTimeout(()=>this.onmessage({data}),3)}
    postMessage(data){this.queue.push(structuredClone(data));setTimeout(()=>scope.onmessage({data:this.queue.shift()}),1)}
    terminate(){}
  };
  const {analyzeHydroAsync,validateHydroAsync,disposeHydroWorker}=await import("../src/hydro/hydro-client.js");
  const a=box("a",2,0),b=box("b",10,-1),results=[];
  for(let round=0;round<6;round++){
    results.push(validateHydroAsync(a).then(()=>analyzeHydroAsync(a,.5)).then(r=>assert.ok(Math.abs(r.volume-1)<1e-9,"a "+r.volume)));
    results.push(analyzeHydroAsync(b,-.5).then(r=>assert.ok(Math.abs(r.volume-5)<1e-9,"b "+r.volume)));
    results.push(...[3,4,5].map(size=>analyzeHydroAsync(box("x"+size,size,0),.5).then(r=>assert.ok(Math.abs(r.volume-size/2)<1e-9))));
    await new Promise(done=>setTimeout(done,2));
  }
  await Promise.all(results);
  disposeHydroWorker();
});
