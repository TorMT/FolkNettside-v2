let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=44845c488c66c92812d605f91a08ed24782c46cd")
      .then(module=>module.default||module);
  }
  return promise;
}
