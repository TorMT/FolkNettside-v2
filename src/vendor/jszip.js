let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=f17afcd727fff844f86840eda46643b0f8d3f1ed")
      .then(module=>module.default||module);
  }
  return promise;
}
