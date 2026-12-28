import {sealHull,worldSoup} from "./hull-sealing.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896";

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
