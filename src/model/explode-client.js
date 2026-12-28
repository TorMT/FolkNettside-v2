// The page's side of explode-worker.js: one plan for each choice of parts, made the first time it is asked for.

/** A plan as scripts/plan_explode.mjs stores it (one row per leg) in the form planExplode gives. */
export function unpackPlan(stored){
  if(stored?.version!==1||!stored.legs)return null;
  const legs={};
  for(const [id,list] of Object.entries(stored.legs))legs[id]=list.map(leg=>Array.isArray(leg)?{offset:leg.slice(0,3),from:leg[3],to:leg[4]}:leg);
  return {...stored,legs};
}

/**
 * parts() gives [{id,name,label,positions,index}] in assembled places; it is called once, at the first request.
 * onState(state,key) with state "planning", "ready" or "failed".
 * get(ids) answers at once with the plan for those parts (null: all of them), or null while there is none yet.
 * The parts not asked for stay still and are in the way.
 * stored: address of a plan already made for the whole model; the worker is only used when it is not there.
 */
export function createExplodeClient({parts,onState=()=>{},budget=15000,stored="",
  create=()=>new Worker(new URL("./explode-worker.js?v=2de50623495ccb059754474b55a24fd868197ddf",import.meta.url),{type:"module"})}){
  const plans=new Map();
  let worker=null,running=null,list=null,timer=0,serial=0,disposed=false,fetching=false;
  const keyOf=ids=>ids?[...ids].map(String).sort().join("\n"):"";
  function stop(){
    clearTimeout(timer);
    worker?.terminate();
    worker=null;running=null;
  }
  function finish(key,plan){
    plans.set(key,plan);
    clearTimeout(timer);running=null;
    onState(plan?"ready":"failed",key);
  }
  function start(key,ids){
    // Only what was asked for last is wanted: a plan still being made for something else is given up.
    if(running)stop();
    try{
      list||=parts();
      if(!worker){
        worker=create();
        worker.onmessage=({data})=>{
          if(!running||data.id!==running.id)return;
          if(data.type==="done")finish(running.key,data.plan);
          else if(data.type==="error"){const at=running.key;stop();finish(at,null)}
        };
        worker.onerror=event=>{
          event?.preventDefault?.();
          const at=running?.key;stop();
          if(at!==undefined)finish(at,null);
        };
      }
      running={id:++serial,key};
      const chosen=ids&&new Set(ids.map(String));
      const fixed=chosen?list.map(part=>String(part.id)).filter(id=>!chosen.has(id)):[];
      // The planner keeps to its own budget; this is for when it cannot.
      timer=setTimeout(()=>{stop();finish(key,null)},budget*3+5000);
      worker.postMessage({id:running.id,parts:list,options:{fixed,budget}});
      onState("planning",key);
    }catch(error){
      stop();finish(key,null);
    }
  }
  function read(){
    fetching=true;
    onState("planning","");
    fetch(stored).then(response=>response.ok?response.json():null).catch(()=>null).then(plan=>{
      fetching=false;
      if(disposed)return;
      const open=unpackPlan(plan);
      if(open){plans.set("",open);onState("ready","")}
      else{stored="";start("",null)}
    });
  }
  return {
    get(ids=null){
      const key=keyOf(ids);
      if(plans.has(key))return plans.get(key);
      if(!disposed&&!key&&stored){
        if(!fetching)read();
        return null;
      }
      if(!disposed&&running?.key!==key)start(key,ids);
      return plans.get(key)??null;
    },
    get busy(){return Boolean(running)||fetching},
    dispose(){disposed=true;stop();plans.clear();list=null}
  };
}
