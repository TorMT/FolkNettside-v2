let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=706fc91fde81e77a7810824471b30558dc9f8d7a")
      .then(module=>module.default||module);
  }
  return promise;
}
