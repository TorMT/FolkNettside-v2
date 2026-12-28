let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=71310071537ab16ed64798d79eac7598647afd19")
      .then(module=>module.default||module);
  }
  return promise;
}
