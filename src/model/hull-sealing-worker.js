import {sealHull,worldSoup} from "./hull-sealing.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a";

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
