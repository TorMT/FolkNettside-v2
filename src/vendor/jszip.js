let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=e61d6866865abd0771b9b2f08fedf10c6b7340c7")
      .then(module=>module.default||module);
  }
  return promise;
}
