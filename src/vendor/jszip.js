let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js")
      .then(module=>module.default||module);
  }
  return promise;
}
