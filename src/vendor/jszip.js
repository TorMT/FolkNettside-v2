let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=d9d179294278e14add32baf1758cf37a6f1ac0e0")
      .then(module=>module.default||module);
  }
  return promise;
}
