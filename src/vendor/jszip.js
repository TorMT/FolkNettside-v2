let promise;

export function getJSZip(){
  if(!promise){
    promise=import("./jszip.min.js?v=543d04dc48c9e62e5512de3883b6bf806957db4e")
      .then(module=>module.default||module);
  }
  return promise;
}
