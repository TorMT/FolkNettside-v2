let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=ac2fe7f065135a221544403e917bd67784e1f2e0")
      .then(module=>module.default||module);
  }
  return promise;
}
