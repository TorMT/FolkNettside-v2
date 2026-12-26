let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=15ff45ea217f45537b182451c3a263971802f14c")
      .then(module=>module.default||module);
  }
  return promise;
}
