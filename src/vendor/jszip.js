let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=0c8fbe7003d2a6d6257fa02bea6526e6c35a600d")
      .then(module=>module.default||module);
  }
  return promise;
}
