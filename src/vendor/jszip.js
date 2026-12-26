let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=86f8c52779f99236819a5fc60aa09a44211a233b")
      .then(module=>module.default||module);
  }
  return promise;
}
