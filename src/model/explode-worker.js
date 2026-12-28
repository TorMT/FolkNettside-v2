// Plans off the page how a visitor's model comes apart, so that a large one does not stop the page.
// In: {id,parts:[{id,name,label,positions,index}],options}. Out: {type:"progress"|"done"|"error",id,…}.
import {planExplode} from "./explode-plan.js?v=9fbcf996e44f40620183f76727222ea918e2e2fc";

self.onmessage=({data})=>{
  const {id,parts,options}=data;
  let told=0;
  try{
    const plan=planExplode(parts,{...options,onProgress:share=>{
      if(share-told>=.05){told=share;self.postMessage({type:"progress",id,share})}
    }});
    self.postMessage({type:"done",id,plan});
  }catch(error){
    self.postMessage({type:"error",id,message:String(error?.message||error)});
  }
};
