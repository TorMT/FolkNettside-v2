let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=3a0e47e43e89419cccb514d5890ce68c1570d5f1")
      .then(module=>module.default||module);
  }
  return promise;
}
