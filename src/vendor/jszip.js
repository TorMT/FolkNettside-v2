let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=59d2342e0a69552a376dceca4860dbb31c028efd")
      .then(module=>module.default||module);
  }
  return promise;
}
