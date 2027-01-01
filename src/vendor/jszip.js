let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=1fdafd34125bf293af309c3957d863c5b031fd1d")
      .then(module=>module.default||module);
  }
  return promise;
}
