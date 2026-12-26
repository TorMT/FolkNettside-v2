let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=d60c400d3eee21ba06e076188593bbeab8b23f9a")
      .then(module=>module.default||module);
  }
  return promise;
}
