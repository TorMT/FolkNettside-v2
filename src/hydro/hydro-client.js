import {executeHydroRequest} from "./hydro-service.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789";

let worker=null;
let requestId=0;
// Every request names the model it is about. The worker keeps a few models, so an answer always belongs
// to the model that was asked about, also when the visitor switches model during a calculation.
const MODELS_IN_WORKER=3;
const modelKeys=new WeakMap();
let nextKey=0,sent=[];
const pending=new Map();

function ensureWorker(){
  if(worker||typeof Worker==="undefined")return worker;
  worker=new Worker(new URL("./hydro-worker.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789",import.meta.url),{type:"module"});
  worker.onmessage=event=>{
    const {id,ok,result,error}=event.data||{};
    const entry=pending.get(id);
    if(!entry)return;
    pending.delete(id);
    ok?entry.resolve(result):entry.reject(new Error(error||"Hydro worker error"));
  };
  worker.onerror=event=>{
    for(const entry of pending.values())entry.reject(new Error(event.message||"Hydro worker failed"));
    pending.clear();
    worker?.terminate();
    worker=null;
    sent=[];
  };
  return worker;
}

function request(type,payload,model){
  const active=ensureWorker();
  if(!active)return null;
  const id=++requestId;
  return new Promise((resolve,reject)=>{
    pending.set(id,{resolve,reject});
    active.postMessage({id,type,payload,model});
  });
}

/** Runs one request for one model, in the worker when there is one. */
async function run(modelDocument,type,payload){
  if(!ensureWorker())return executeHydroRequest(modelDocument,type,payload);
  if(!modelKeys.has(modelDocument))modelKeys.set(modelDocument,++nextKey);
  const key=modelKeys.get(modelDocument);
  if(sent.includes(key))sent=[...sent.filter(item=>item!==key),key];
  else{
    sent.push(key);
    // Messages arrive in order, so the model is in place before the request below.
    request("setModel",{modelDocument},key).catch(()=>{sent=sent.filter(item=>item!==key)});
    if(sent.length>MODELS_IN_WORKER)request("dropModel",{},sent.shift()).catch(()=>{});
  }
  return request(type,payload,key);
}

export const analyzeHydroAsync=(model,waterline)=>run(model,"analyze",{waterline});
export const integrateHullPressureAsync=(model,options)=>run(model,"pressure",options);
export const hydroCurveAsync=(model,options)=>run(model,"curve",options);
export const solveHydroDraftAsync=(model,targetVolume,options)=>run(model,"solve",{targetVolume,...options});
export const attitudeHydroAsync=(model,options)=>run(model,"attitude",options);
export const attitudeCurveAsync=(model,options)=>run(model,"attitudeCurve",options);
export const solveAttitudeEquilibriumAsync=(model,options)=>run(model,"equilibrium",options);
export const gzCurveAsync=(model,options)=>run(model,"gz",options);
export const validateHydroAsync=model=>run(model,"validate",{});

export function disposeHydroWorker(){
  worker?.terminate();
  worker=null;
  sent=[];
  pending.clear();
}
