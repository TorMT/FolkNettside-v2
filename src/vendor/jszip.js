let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=4765c12418da706e530dab12d03c74bd8ec75cae")
      .then(module=>module.default||module);
  }
  return promise;
}
