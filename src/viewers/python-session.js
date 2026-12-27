/**
 * Own one Python execution session per viewer. Repeated notebook cells share
 * Python globals; Stop destroys the Worker and therefore resets the session.
 */
export function createPythonSession({workerFactory=()=>new Worker(
  new URL("./python-worker.js?v=b527b9cfa1cfd7920d1ce44756f112446af08789",import.meta.url)
)}={}){
  let worker=null,seq=0,pending=new Map(),disposed=false;
  const init=()=>{
    if(disposed)throw new Error("Python er avsluttet");
    if(worker)return worker;
    worker=workerFactory();
    const current=worker;
    current.onmessage=event=>{
      // Events queued by a terminated Worker cannot affect a new session.
      if(worker!==current)return;
      const msg=event?.data||{};
      const entry=pending.get(msg.id);
      if(!entry)return;
      if(msg.phase==="loading"){entry.status?.("Laster Python og pakker …");return}
      if(msg.phase==="running"){entry.status?.("Kjører …");return}
      if(msg.phase==="output"){entry.onOutput?.(msg.output);return}
      pending.delete(msg.id);
      msg.ok?entry.resolve(msg):entry.reject(Object.assign(new Error(
        msg.error||"Python-kjøringen feilet"),{stdout:msg.stdout,stderr:msg.stderr}));
    };
    current.onerror=event=>{
      if(worker!==current)return;
      reset(new Error(event.message||"Python stoppet uventet"));
    };
    return worker;
  };
  const reset=(reason=Object.assign(new Error("Kjøringen ble stoppet"),{stopped:true}))=>{
    for(const entry of pending.values())entry.reject(reason);
    pending.clear();worker?.terminate();worker=null;
  };
  const request=(type,payload={},status=null,onOutput=null)=>{
    const active=init(),id=++seq;
    return new Promise((resolve,reject)=>{
      pending.set(id,{resolve,reject,status,onOutput});
      try{active.postMessage({id,type,...payload})}
      catch(error){pending.delete(id);reject(error)}
    });
  };
  return {
    run(code,{status,stdin="",sourceURL="",siblingRelayURL="",siblingFiles,onOutput}={}){
      return request("run",{code,stdin,sourceURL,siblingRelayURL,...(siblingFiles?{siblingFiles}:{})},status,onOutput)
    },
    mount(files,{status}={}){return request("mount",{files},status)},
    stop(){reset()},
    dispose(){disposed=true;reset(Object.assign(new Error("Python-vinduet ble lukket"),{stopped:true}))},
    get running(){return pending.size>0}
  };
}
