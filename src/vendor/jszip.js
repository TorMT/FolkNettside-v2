let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=1376cd3c04b8fee122ef7070fe752ab50d91c896")
      .then(module=>module.default||module);
  }
  return promise;
}
