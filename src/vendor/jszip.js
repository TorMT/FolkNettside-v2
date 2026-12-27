let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=53b22a2ab6361a68c428e4d7256a8d40cbcc5b75")
      .then(module=>module.default||module);
  }
  return promise;
}
