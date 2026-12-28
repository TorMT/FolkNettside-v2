import {sealHull,worldSoup} from "./hull-sealing.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371";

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
