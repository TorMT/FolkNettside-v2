let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=26aac752a8980b550002c8b2546956192624adba")
      .then(module=>module.default||module);
  }
  return promise;
}
