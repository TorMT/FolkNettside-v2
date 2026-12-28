let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=2de50623495ccb059754474b55a24fd868197ddf")
      .then(module=>module.default||module);
  }
  return promise;
}
