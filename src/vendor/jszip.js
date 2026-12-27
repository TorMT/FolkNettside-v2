let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=ec32913da418ec9165942448f548648e677b90a4")
      .then(module=>module.default||module);
  }
  return promise;
}
