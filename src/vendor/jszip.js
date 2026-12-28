let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=93b426e8e32a9acb6c36366f6fb38797723ed371")
      .then(module=>module.default||module);
  }
  return promise;
}
