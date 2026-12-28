import {executeHydroRequest} from "./hydro-service.js?v=f31f8b93f7a651d10cf407b691be08ebba1a84f4";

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
