import {sealHull,worldSoup} from "./hull-sealing.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e";

// Sealing runs off the UI thread; «Avbryt» ends the worker.
self.onmessage=event=>{
  try{
    const {model,selectedIds,options}=event.data;
    self.postMessage({progress:"Leser flatene"});
    const result=sealHull(worldSoup(model,selectedIds),{...options,
      onProgress:progress=>self.postMessage({progress})});
    self.postMessage({result});
  }catch(error){
    self.postMessage({error:String(error?.message||error)});
  }
};
