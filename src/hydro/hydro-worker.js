import {executeHydroRequest} from "./hydro-service.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d";

const models=new Map();

self.onmessage=event=>{
  const {id,type,payload={},model}=event.data||{};
  try{
    if(type==="setModel"){
      models.set(model,payload.modelDocument);
      self.postMessage({id,ok:true,result:{components:payload.modelDocument?.components?.length||0}});
      return;
    }
    if(type==="dropModel"){
      models.delete(model);
      self.postMessage({id,ok:true,result:null});
      return;
    }
    const result=executeHydroRequest(models.get(model),type,payload);
    self.postMessage({id,ok:true,result});
  }catch(error){
    self.postMessage({id,ok:false,error:String(error?.message||error)});
  }
};
